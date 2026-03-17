module.exports = {
	reactStrictMode: true,
	env: {
		API_KEY: process.env.REACT_APP_FIREBASE_API_KEY || process.env.API_KEY,
		AUTH_DOMAIN: process.env.REACT_APP_AUTH_DOMAIN || process.env.AUTH_DOMAIN,
		PROJECT_ID: process.env.REACT_APP_PROJECT_ID || process.env.PROJECT_ID,
		STORAGE_BUCKET:
			process.env.REACT_APP_STORAGE_BUCKET || process.env.STORAGE_BUCKET,
		MESSAIN_SENDER_ID:
			process.env.REACT_APP_MESSAIN_SENDER_ID ||
			process.env.MESSAGING_SENDER_ID ||
			process.env.MESSAIN_SENDER_ID,
		APPID:
			process.env.REACT_APP_APPID ||
			process.env.APP_ID ||
			process.env.APPID,
	},
}
