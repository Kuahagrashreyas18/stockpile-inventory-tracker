package com.inventory.util;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.function.Function;

public final class CsvExporter {

    private CsvExporter() {
    }

    public static <T> byte[] toCsv(String[] headers, List<T> rows, Function<T, String[]> rowMapper) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println(String.join(",", headers));
            for (T row : rows) {
                String[] values = rowMapper.apply(row);
                String[] escaped = new String[values.length];
                for (int i = 0; i < values.length; i++) {
                    escaped[i] = escape(values[i]);
                }
                writer.println(String.join(",", escaped));
            }
        }
        return out.toByteArray();
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
