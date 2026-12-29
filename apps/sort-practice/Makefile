SHELL := /bin/sh

ROOT_DIR := ../..
SRC_DIR := src
DIST_DIR := dist
ASSETS_DIR := $(DIST_DIR)/assets
PNPM ?= pnpm
TSC ?= $(PNPM) --dir $(abspath $(ROOT_DIR)) exec tsc

TS_SRC := $(SRC_DIR)/main.ts $(SRC_DIR)/game.ts
HTML_SRC := $(SRC_DIR)/index.html
CSS_SRC := $(SRC_DIR)/style.css

HTML_OUT := $(DIST_DIR)/index.html
CSS_OUT := $(ASSETS_DIR)/style.css

.PHONY: all build clean test

all: build

build: $(HTML_OUT) $(CSS_OUT)
	$(TSC) --target ES2020 --module ES2020 --strict --skipLibCheck --outDir $(abspath $(ASSETS_DIR)) $(abspath $(TS_SRC))

$(DIST_DIR):
	mkdir -p $(DIST_DIR)

$(ASSETS_DIR):
	mkdir -p $(ASSETS_DIR)

$(HTML_OUT): $(HTML_SRC) | $(DIST_DIR)
	cp $(HTML_SRC) $(HTML_OUT)

$(CSS_OUT): $(CSS_SRC) | $(ASSETS_DIR)
	cp $(CSS_SRC) $(CSS_OUT)

test: build
	$(PNPM) exec node --test tests/game.test.mjs

clean:
	rm -rf $(DIST_DIR)
