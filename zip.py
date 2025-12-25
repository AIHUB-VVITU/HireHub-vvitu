import os
import zipfile


# To exclude 'node_modules' subfolder, modify the function as follows:
def zip_folder(input_folder, output_folder, zip_name):
    """
    Zips the contents of input_folder and saves the zip file in output_folder with the given zip_name.
    Excludes 'node_modules' subfolder if present.
    """

    if not os.path.isdir(input_folder):
        raise ValueError(f"Input folder '{input_folder}' does not exist.")
    if not os.path.isdir(output_folder):
        os.makedirs(output_folder, exist_ok=True)
    zip_path = os.path.join(output_folder, zip_name)
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(input_folder):
            # Exclude 'node_modules' directory
            if 'node_modules' in dirs:
                dirs.remove('node_modules')
            for file in files:
                abs_path = os.path.join(root, file)
                rel_path = os.path.relpath(abs_path, input_folder)
                zipf.write(abs_path, rel_path)
    return zip_path

# Example usage:
# Example usage:
zip_file_path = zip_folder('A:\\New_Task\\fastapi_pro', 'A:\\New_Task', 'backend.zip')