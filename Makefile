# outta-here – Firefox Extension Makefile
#
# Build targets:
#   make        - Create outta-here-v$(VERSION).zip for submission to addons.mozilla.org
#   make clean  - Remove generated artifacts
#   make validate - Validate manifest.json syntax

VERSION := 1.0.1
EXTENSION_NAME := outta-here
ZIP_NAME := $(EXTENSION_NAME)-v$(VERSION).zip

# All files that belong in the extension package
SRC_FILES := manifest.json \
             popup.html popup.css popup.js \
             content.js background.js \
             options.html options.css options.js \
             m-outta-here.png \
             LICENSE README.md

.PHONY: all clean validate zip

all: validate zip

validate: manifest.json
	@echo "Validating manifest.json..."
	@python3 -m json.tool manifest.json > /dev/null
	@echo "manifest.json is valid JSON."

zip: $(SRC_FILES)
	@echo "Building $(ZIP_NAME)..."
	@rm -f $(ZIP_NAME)
	@zip -r $(ZIP_NAME) $(SRC_FILES)
	@echo "Build complete: $(ZIP_NAME)"

clean:
	@rm -f $(ZIP_NAME)
	@echo "Cleaned up build artifacts."
