# URL-SHORTER API

> URL Shorter restapi application provide the feature of shorten any url.
> It retrieve a url pass on to it via /shorten POST endpoint and generate
> a random shortcode representing that url, this helpful for a tediuos url
> to be recall easily.
> this project is written in JavaScript and represent a completion of project
> challenge from [roadmap.sh] <https://roadmap.sh/projects/url-shortening-service>

## Features

- Generate a shorten code for a url.
- GET/DELETE/UPDATE a url shorten.

### Technical Stack

- Javascript
- MongoDb

#### How to run

- clone and cd into the project.
- Open the project in the terminal.
- `npm install` to install the project dependencies.
- `npm start` to start the project.
- `npm start:dev` to start the project in develpment mode.

#### Dependencies

- `@fastify/mongodb`: `^9.0.2`
- `fastify`: `^5.5.0`,
- `fastify-plugin`: `^5.0.1`

METHOD | URL | DESCRIPTION

---

GET | <http://0.0.0.0:5000/shorten/shortCode> | Query a registered url by it shortCode.
GET | <http://0.0.0.0:5000/shorten?url=> | Query a url with a original url.
POST | <http://0.0.0.0:5000/shorten> | Register a new shortCode for a url.
POST | <http://0.0.0.0:5000/shorten/shortCode> | Update a shortCode url.
DELETE | <http://0.0.0.0:5000/shorten/shortCode> | Delete a url short by shortCode.

##### Folder Structure

> /urlshorter-restapi-fastifyjs
>
> > README.md
>
> > routes.plugin.js
>
> > server.js
>
> > package.json
>
> yarn.lock
>
> > .gitignore
