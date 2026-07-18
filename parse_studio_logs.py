import json

def parse_logs():
    file_path = r"D:\Downloads\studio-logs-2026-07-18T04_46_39.json"
    with open(file_path, 'r', encoding='utf-8') as f:
        logs = json.load(f)
        
    output = []
    output.append(f"Total log items: {len(logs)}")
    
    # We want to print the last 50 log items to see what happened at the end
    last_items = logs[-60:]
    for idx, item in enumerate(last_items):
        output.append(f"\n--- ITEM {idx+1} ---")
        output.append(f"Timestamp: {item.get('timestamp')}")
        output.append(f"Source: {item.get('source')}")
        output.append(f"Direction: {item.get('direction')}")
        output.append(f"Method: {item.get('method')}")
        if "params" in item:
            output.append(f"Params: {json.dumps(item['params'])}")
        if "result" in item:
            output.append(f"Result: {json.dumps(item['result'])}")
        if "error" in item:
            output.append(f"Error: {json.dumps(item['error'])}")
        if "message" in item:
            output.append(f"Message: {item['message']}")
        if "level" in item:
            output.append(f"Level: {item['level']}")
            
    with open("parse_output.txt", "w", encoding="utf-8") as f_out:
        f_out.write("\n".join(output))

if __name__ == "__main__":
    parse_logs()
