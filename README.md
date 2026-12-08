# Kinde Starter Kit - NextJS

This is a NextJS template with [KindeAuth](https://kinde.com/docs/sdks/nextjs-sdk).

## Register an account on Kinde

To get started set up an account on [Kinde](https://app.kinde.com/register).

## Setup your local environment

Clone this repo and install dependencies by running `npm i`

Make a copy of `.env_sample` and name it simply `.env`. Set the following variables with the details from the Kinde `App Keys` page

> KINDE_ISSUER_URL - The token host value
>
> KINDE_CLIENT_SECRET - The client secret

e.g

```
KINDE_ISSUER_URL=https://<your_subdomain>.kinde.com
KINDE_CLIENT_SECRET=<your_client_secret>
```

## Set your Callback and Logout URLs

Your user will be redirected to Kinde to authenticate. After they have logged in or registered they will be redirected back to your NextJS application.

You need to specify in Kinde which url you would like your user to be redirected to in order to authenticate your app.

On the App Keys page set ` Allowed callback URLs` to `http://localhost:3000/api/auth/kinde_callback`

> Important! This is required for your users to successfully log in to your app.

You will also need to set the url they will be redirected to upon logout. Set the `Allowed logout redirect URLs` to http://localhost:3000.

## Start the app

Run `npm run dev` and navigate to `http://localhost:3000`.

Click on `Sign up` and register your first user for your business!

## List organizations from the backend

The backend route `GET /api/organizations` requests a short-lived machine-to-machine
access token and calls the Kinde Management API endpoint
`GET /api/v1/organizations`. Configure a Kinde M2M application with the
`read:organizations` scope and set `KINDE_M2M_CLIENT_ID` and
`KINDE_M2M_CLIENT_SECRET` in `.env`. The M2M secret is used only on the server and
is never sent to the browser.

With the app running, open `http://localhost:3000/api/organizations` or run:

```bash
curl http://localhost:3000/api/organizations
```

## View users in Kinde

If you navigate to the "Users" page within Kinde you will see your newly registered user there. 🚀
