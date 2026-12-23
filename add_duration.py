import os
import re

count = 0
for root, _, files in os.walk('lib'):
    for file in files:
        if file.endswith('.dart'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Simple replacement: look for 'SnackBar(' that isn't followed immediately by 'duration'
            # We'll iteratively replace SnackBar( -> SnackBar(duration: const Duration(milliseconds: 1500), 
            # while avoiding multiple replacements
            
            original_content = content
            # split by SnackBar(
            parts = content.split('SnackBar(')
            if len(parts) > 1:
                new_content = parts[0]
                for p in parts[1:]:
                    # if duration is already specified in this SnackBar block (very rough check, looking at next 150 chars)
                    if 'duration:' in p[:200]:
                        new_content += 'SnackBar(' + p
                    else:
                        new_content += 'SnackBar(duration: const Duration(milliseconds: 1500), ' + p
                        count += 1
                
                if new_content != original_content:
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(new_content)

print(f"Added duration to {count} SnackBars.")
