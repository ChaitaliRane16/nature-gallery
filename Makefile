IMAGE_NAME ?= nature-gallery
TAG ?= local

check-files:
	test -f index.html && test -f styles.css && test -f app.js && test -f Dockerfile

docker-build: check-files
	docker build -t $(IMAGE_NAME):$(TAG) .

docker-run: docker-build
	docker run --rm -p 8080:80 --name $(IMAGE_NAME) $(IMAGE_NAME):$(TAG)