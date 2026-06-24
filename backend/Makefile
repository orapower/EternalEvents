build:
	npm run build
	cp -r dist public ../frontend/dist 2>/dev/null || true

deploy-build:
	cd ../frontend && npm run build
	rm -rf public && mkdir -p public
	cp -r ../frontend/dist/. public/
	npm run build

.PHONY: build deploy-build
