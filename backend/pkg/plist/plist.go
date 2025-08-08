package plist

import (
	"bytes"
	"encoding/xml"
	"fmt"
	"reflect"
	"strings"
	"time"
)

func Marshal(v interface{}) ([]byte, error) {
	var buf bytes.Buffer

	buf.WriteString(`<?xml version="1.0" encoding="UTF-8"?>`)
	buf.WriteString("\n")
	buf.WriteString(`<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">`)
	buf.WriteString("\n")
	buf.WriteString(`<plist version="1.0">`)
	buf.WriteString("\n")

	if err := marshalValue(&buf, reflect.ValueOf(v), 0); err != nil {
		return nil, err
	}

	buf.WriteString("\n</plist>")
	return buf.Bytes(), nil
}

// marshalValue 序列化反射值
func marshalValue(buf *bytes.Buffer, v reflect.Value, indent int) error {
	indentStr := strings.Repeat("\t", indent)

	switch v.Kind() {
	case reflect.Struct:
		buf.WriteString(indentStr + "<dict>\n")

		t := v.Type()
		for i := 0; i < v.NumField(); i++ {
			field := t.Field(i)
			fieldValue := v.Field(i)

			// 跳过未导出的字段
			if !fieldValue.CanInterface() {
				continue
			}

			// 获取plist标签
			tag := field.Tag.Get("plist")
			if tag == "-" {
				continue
			}

			// 解析标签
			tagParts := strings.Split(tag, ",")
			fieldName := tagParts[0]
			if fieldName == "" {
				fieldName = field.Name
			}

			// 检查omitempty选项
			omitEmpty := len(tagParts) > 1 && tagParts[1] == "omitempty"
			if omitEmpty && isEmpty(fieldValue) {
				continue
			}

			// 写入键
			buf.WriteString(indentStr + "\t<key>" + fieldName + "</key>\n")

			// 写入值
			if err := marshalValue(buf, fieldValue, indent+1); err != nil {
				return err
			}
		}

		buf.WriteString(indentStr + "</dict>\n")

	case reflect.Slice, reflect.Array:
		buf.WriteString(indentStr + "<array>\n")

		for i := 0; i < v.Len(); i++ {
			if err := marshalValue(buf, v.Index(i), indent+1); err != nil {
				return err
			}
		}

		buf.WriteString(indentStr + "</array>\n")

	case reflect.String:
		str := v.String()
		var escapedBuf bytes.Buffer
		xml.EscapeText(&escapedBuf, []byte(str))
		buf.WriteString(indentStr + "<string>" + escapedBuf.String() + "</string>\n")

	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		buf.WriteString(indentStr + fmt.Sprintf("<integer>%d</integer>\n", v.Int()))

	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		buf.WriteString(indentStr + fmt.Sprintf("<integer>%d</integer>\n", v.Uint()))

	case reflect.Float32, reflect.Float64:
		buf.WriteString(indentStr + fmt.Sprintf("<real>%g</real>\n", v.Float()))

	case reflect.Bool:
		if v.Bool() {
			buf.WriteString(indentStr + "<true/>\n")
		} else {
			buf.WriteString(indentStr + "<false/>\n")
		}

	case reflect.Ptr:
		if v.IsNil() {
			return nil
		}
		return marshalValue(buf, v.Elem(), indent)

	case reflect.Interface:
		if v.IsNil() {
			return nil
		}
		return marshalValue(buf, v.Elem(), indent)

	default:
		// 检查是否是time.Time类型
		if v.Type() == reflect.TypeOf(time.Time{}) {
			t := v.Interface().(time.Time)
			// iOS配置文件使用ISO 8601格式
			timeStr := t.UTC().Format("2006-01-02T15:04:05Z")
			buf.WriteString(indentStr + "<date>" + timeStr + "</date>\n")
		} else {
			return fmt.Errorf("unsupported type: %v", v.Type())
		}
	}

	return nil
}

// isEmpty 检查值是否为空
func isEmpty(v reflect.Value) bool {
	switch v.Kind() {
	case reflect.Array, reflect.Map, reflect.Slice, reflect.String:
		return v.Len() == 0
	case reflect.Bool:
		return !v.Bool()
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return v.Int() == 0
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64, reflect.Uintptr:
		return v.Uint() == 0
	case reflect.Float32, reflect.Float64:
		return v.Float() == 0
	case reflect.Interface, reflect.Ptr:
		return v.IsNil()
	}
	return false
}
