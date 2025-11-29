<%!
    // JSON Helper Methods - Manual JSON building without external libraries
    public String escapeJson(String str) {
        if (str == null) return "null";
        return "\"" + str.replace("\\", "\\\\")
                         .replace("\"", "\\\"")
                         .replace("\n", "\\n")
                         .replace("\r", "\\r")
                         .replace("\t", "\\t") + "\"";
    }
    
    public String buildJsonObject(String... pairs) {
        StringBuilder json = new StringBuilder("{");
        for (int i = 0; i < pairs.length; i += 2) {
            if (i > 0) json.append(",");
            json.append(escapeJson(pairs[i])).append(":");
            if (i + 1 < pairs.length) {
                String value = pairs[i + 1];
                if (value == null) {
                    json.append("null");
                } else if (value.equals("true") || value.equals("false") || 
                           value.matches("^-?\\d+(\\.\\d+)?$")) {
                    json.append(value);
                } else if (value.startsWith("{") || value.startsWith("[")) {
                    json.append(value);
                } else {
                    json.append(escapeJson(value));
                }
            }
        }
        json.append("}");
        return json.toString();
    }
    
    public String buildJsonArray(String... items) {
        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < items.length; i++) {
            if (i > 0) json.append(",");
            if (items[i] == null) {
                json.append("null");
            } else if (items[i].startsWith("{") || items[i].startsWith("[")) {
                json.append(items[i]);
            } else if (items[i].equals("true") || items[i].equals("false") || 
                       items[i].matches("^-?\\d+(\\.\\d+)?$")) {
                json.append(items[i]);
            } else {
                json.append(escapeJson(items[i]));
            }
        }
        json.append("]");
        return json.toString();
    }
%>

