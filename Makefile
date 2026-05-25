.PHONY: help up down downV

FOLDERS := admin user llmhub plugin database portal
FOLDERS_UP_ALL := llmhub plugin database portal admin user
FOLDERS_DOWN_ALL := llmhub plugin database portal admin user
REBUILD_FLAG := $(filter --rebuild rebuild,$(MAKECMDGOALS))

help:
	@echo "Usage:"
	@echo "  make up <folder>"
	@echo "  make up all"
	@echo "  make -- up <folder> --rebuild"
	@echo "  make -- up all --rebuild"
	@echo "  make up <folder> rebuild"
	@echo "  make up all rebuild"
	@echo "  make down <folder>"
	@echo "  make down all"
	@echo "  make downV <folder>"
	@echo "Available folders: $(FOLDERS)"

up:
	@if [ "$(word 2,$(MAKECMDGOALS))" = "all" ]; then \
		for folder in $(FOLDERS_UP_ALL); do \
			$(MAKE) _compose ACTION=up FOLDER=$$folder REBUILD=$(if $(REBUILD_FLAG),1,0); \
		done; \
	else \
		$(MAKE) _compose ACTION=up FOLDER=$(word 2,$(MAKECMDGOALS)) REBUILD=$(if $(REBUILD_FLAG),1,0); \
	fi

down:
	@if [ "$(word 2,$(MAKECMDGOALS))" = "all" ]; then \
		for folder in $(FOLDERS_DOWN_ALL); do \
			$(MAKE) _compose ACTION=down FOLDER=$$folder; \
		done; \
	else \
		$(MAKE) _compose ACTION=down FOLDER=$(word 2,$(MAKECMDGOALS)); \
	fi

downV:
	@$(MAKE) _compose ACTION=downV FOLDER=$(word 2,$(MAKECMDGOALS))

_compose:
	@if [ -z "$(FOLDER)" ]; then \
		echo "Missing folder. Use one of: $(FOLDERS)"; \
		exit 1; \
	fi
	@if ! echo "$(FOLDERS)" | tr ' ' '\n' | grep -qx "$(FOLDER)"; then \
		echo "Invalid folder: $(FOLDER). Use one of: $(FOLDERS)"; \
		exit 1; \
	fi
	@if [ "$(ACTION)" = "up" ]; then \
		if [ "$(REBUILD)" = "1" ]; then \
			( cd "$(FOLDER)" && INSTANCE_NAME="$(FOLDER)" docker compose --project-directory . --env-file .env -p "$(FOLDER)" -f docker/docker-compose.yml down --rmi local ); \
			( cd "$(FOLDER)" && INSTANCE_NAME="$(FOLDER)" docker compose --project-directory . --env-file .env -p "$(FOLDER)" -f docker/docker-compose.yml up -d --build --force-recreate ); \
		else \
			cd "$(FOLDER)" && INSTANCE_NAME="$(FOLDER)" docker compose --project-directory . --env-file .env -p "$(FOLDER)" -f docker/docker-compose.yml up -d; \
		fi; \
	elif [ "$(ACTION)" = "down" ]; then \
		cd "$(FOLDER)" && INSTANCE_NAME="$(FOLDER)" docker compose --project-directory . --env-file .env -p "$(FOLDER)" -f docker/docker-compose.yml down; \
	elif [ "$(ACTION)" = "downV" ]; then \
		cd "$(FOLDER)" && INSTANCE_NAME="$(FOLDER)" docker compose --project-directory . --env-file .env -p "$(FOLDER)" -f docker/docker-compose.yml down -v; \
	else \
		echo "Unknown action: $(ACTION)"; \
		exit 1; \
	fi

%:
	@:

$(FOLDERS) all rebuild --rebuild:
	@:
