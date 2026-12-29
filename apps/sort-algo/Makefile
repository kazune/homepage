SHELL := /bin/sh

include revision.mk

CACHE_DIR := .build
SOURCE_DIR := $(CACHE_DIR)/$(SOURCE_COMMIT)
DIST_DIR := dist

.PHONY: all fetch build clean
all: build

fetch build:
	@set -eu; \
	mkdir -p "$(CACHE_DIR)"; \
	lock="$(CACHE_DIR)/.lock"; \
	if ! mkdir "$$lock"; then \
		echo "sort-algo: another fetch or build is using $(CACHE_DIR)" >&2; \
		exit 1; \
	fi; \
	staging=; \
	cleanup() { \
		if [ -n "$$staging" ]; then \
			if [ -d "$$staging/previous" ] && [ ! -e "$(DIST_DIR)" ]; then \
				mv "$$staging/previous" "$(DIST_DIR)" || return; \
			fi; \
			rm -rf "$$staging"; \
		fi; \
		rmdir "$$lock"; \
	}; \
	trap cleanup EXIT; \
	trap 'exit 1' HUP INT TERM; \
	staging=$$(mktemp -d "$(CACHE_DIR)/.staging.XXXXXX"); \
	if [ ! -d "$(SOURCE_DIR)" ]; then \
		git init -q "$$staging/git"; \
		git -C "$$staging/git" fetch --quiet --depth=1 -- "$(SOURCE_URL)" "$(SOURCE_COMMIT)"; \
		test "$$(git -C "$$staging/git" rev-parse FETCH_HEAD)" = "$(SOURCE_COMMIT)"; \
		git -C "$$staging/git" archive -o "$(CURDIR)/$$staging/source.tar" FETCH_HEAD; \
		mkdir "$$staging/source"; \
		tar -xf "$$staging/source.tar" -C "$$staging/source"; \
		mv "$$staging/source" "$(SOURCE_DIR)"; \
	fi; \
	if [ "$@" = build ]; then \
		$(MAKE) -C "$(SOURCE_DIR)" build; \
		test -f "$(SOURCE_DIR)/dist/index.html"; \
		mkdir "$$staging/dist"; \
		cp -R "$(SOURCE_DIR)/dist/." "$$staging/dist/"; \
		if [ -d "$(DIST_DIR)" ]; then mv "$(DIST_DIR)" "$$staging/previous"; fi; \
		mv "$$staging/dist" "$(DIST_DIR)"; \
	fi

clean:
	rm -rf "$(DIST_DIR)"
