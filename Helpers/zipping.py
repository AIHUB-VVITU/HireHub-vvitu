from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


SOURCE_DIR = Path(r"C:\Users\DELL\OneDrive\Documents\Bhargav's Files\HireHub-vvitu-main")
OUTPUT_ZIP = SOURCE_DIR.parent / f"{SOURCE_DIR.name}.zip"


def should_exclude(path: Path) -> bool:
	"""Return True for paths we do not want in the zip."""
	if path.name == ".gitignore":
		return True

	# Exclude any file/folder inside node_modules
	return "node_modules" in path.parts


def create_zip(source_dir: Path, output_zip: Path) -> None:
	if not source_dir.exists() or not source_dir.is_dir():
		raise FileNotFoundError(f"Source directory not found: {source_dir}")

	with ZipFile(output_zip, "w", compression=ZIP_DEFLATED) as zip_file:
		for item in source_dir.rglob("*"):
			if item.is_dir() or should_exclude(item):
				continue

			arcname = item.relative_to(source_dir)
			zip_file.write(item, arcname)

	print(f"Zip created successfully: {output_zip}")


if __name__ == "__main__":
	create_zip(SOURCE_DIR, OUTPUT_ZIP)
