import os
import zipfile

def create_project_zip():
    root_dir = os.path.abspath(os.getcwd())
    zip_filename = os.path.join(root_dir, "meshginbama-source-complete.zip")
    
    exclude_dirs = {'node_modules', '.git', 'dist', '.aistudio', '__pycache__', '.DS_Store'}
    exclude_files = {'.env', 'meshginbama-source-complete.zip'}
    
    included_files_count = 0
    folder_structure = []

    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for dirpath, dirnames, filenames in os.walk(root_dir):
            # Modify dirnames in-place to skip excluded directories
            dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
            
            rel_dir = os.path.relpath(dirpath, root_dir)
            if rel_dir != '.':
                folder_structure.append(rel_dir)
                
            for file in filenames:
                if file in exclude_files:
                    continue
                if file.endswith('.zip') or file.endswith('.log'):
                    continue
                    
                full_path = os.path.join(dirpath, file)
                rel_path = os.path.relpath(full_path, root_dir)
                zipf.write(full_path, rel_path)
                included_files_count += 1
                
    print(f"ZIP archive created successfully: {zip_filename}")
    print(f"Total files included: {included_files_count}")

if __name__ == "__main__":
    create_project_zip()
