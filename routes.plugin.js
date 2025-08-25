import fastifyPlugin from "fastify-plugin";

function genShorten() {
	const dictionary =
		"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890";
	let picked = [];
	for (let i = 0; i < 8; i++) {
		picked.push(dictionary[Math.floor(Math.random() * dictionary.length)]);
	}

	picked = picked.reverse();
	const randomString = Math.floor(Math.random() * Date.now())
		.toString(32)
		.slice(2)
		.split("");

	return conflict(picked, randomString);
}

function conflict(aList, bList) {
	let string = "";

	if (aList.length === bList.length || aList.length > bList.length) {
		for (let x = 0; x < bList.length; x += 2) {
			string += aList[x] + bList[x];
		}
	} else if (aList.length < bList.length) {
		for (let x = 0; x < aList.length; x += 2) {
			string += aList[x] + bList[x];
		}
	}
	return string;
}

async function query(request, reply) {
	try {
		const { shortCode } = request.params;
		const { url } = request.query;
		const filter = shortCode ? { shortCode } : { url };
		return (
			(await this.mongo.db.collection("urls").findOne(filter)) ||
			reply
				.code(404)
				.send(
					"That short code seems not to be associated with any url, definitly its not registed.",
				)
		);
	} catch (error) {
		reply
			.code(500)
			.send(`Sorry, something went wrong, REASON: ${error?.message}`);
	}
}

const shortCodeSchemaParam = {
	schema: {
		params: {
			type: "object",
			required: "shortCode",
			properties: {
				shortCode: { type: "string" },
			},
		},
	},
};

const shortCodeSchemaBody = {
	schema: {
		body: {
			type: "object",
			required: ["url"],
			properties: {
				url: { type: "string" },
			},
		},
	},
};

const shortCodeSchema = {
	schema: {
		params: shortCodeSchemaParam.schema,
		body: shortCodeSchemaBody.body,
	},
};

export default fastifyPlugin(async (app) => {
	app
		.get("/shorten/:shortCode", {
			schema: shortCodeSchemaParam,
			handler: query,
		})
		.get("/shorten?url", { handler: query })
		.post(
			"/shorten",
			{
				schema: shortCodeSchemaBody,
			},
			async (request, reply) => {
				try {
					const { url } = request.body;
					const urlsCollection = app.mongo.db.collection("urls");

					const existed = await urlsCollection.findOne(
						{ url },
						{ shortCode: 1 },
					);
					if (existed) {
						reply.code(400);
						return `Sorry, the url is already been registered with the shorten ${existed.shortCode}, please provide another one.`;
					}

					let shortCode = genShorten();
					while (!!(await urlsCollection.findOne({ shortCode }))) {
						shortCode = genShorten();
					}

					const now = new Date(Date.now());
					await urlsCollection.insertOne({
						id: new app.mongo.ObjectId().toString(),
						url,
						shortCode,
						createdAt: now,
						updatedAt: now,
					});

					return shortCode;
				} catch (error) {
					reply.code(500).send("Sorry, something went wrong on our side.");
				}
			},
		)
		.put(
			"/shorten/:shortCode",
			{ schema: shortCodeSchema },
			async (request) => {
				try {
					const { acknowledged, modifiedCount } = await app.mongo.db
						.collection("urls")
						.updateOne(
							{ shortCode: request.params.shortCode },
							{ $set: { url: request.body.url } },
						);
					return acknowledged || (acknowledged && modifiedCount)
						? genShorten()
						: "Sorry, could not update a url associated with this shortCode, it might not be found or something went wrong.";
				} catch (error) {
					reply
						.code(500)
						.send(
							`Sorry, something went wrong on our side, REASON: ${error?.message}`,
						);
				}
			},
		)
		.delete(
			"/shorten/:shortCode",
			{ schema: shortCodeSchemaParam },
			async (request) => {
				try {
					const { acknowledged, deletedCount } = await app.mongo.db
						.collection("urls")
						.deleteOne({ shortCode: request.params.shortCode });
					return acknowledged || (acknowledged && deletedCount)
						? true
						: "Sorry, could not delete a url and it associated shortCode at the moment, it might not be found or deleted or something went wrong.";
				} catch (error) {
					reply
						.code(500)
						.send(
							`Sorry, something went wrong on our side, REASON: ${error?.message}`,
						);
				}
			},
		);
});
