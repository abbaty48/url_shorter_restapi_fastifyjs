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
	console.log("STRING: ", string);
	return string;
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

export default fastifyPlugin(async (app) => {
	app
		.get(
			"/shorten/:shortCode",
			{ schema: shortCodeSchemaParam },
			async (request, reply) => {
				try {
					return (
						(await app.mongo.db
							.collection("urls")
							.findOne({ shortCode: request.params.shortCode })) ||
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
			},
		)
		.post(
			"/shorten",
			{
				schema: {
					body: {
						type: "object",
						required: ["url"],
						properties: {
							url: { type: "string" },
						},
					},
				},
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
		.put("/", async (request) => { })
		.delete("/", async (request) => { });
});
