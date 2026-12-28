# What is this?

The web server of this project.

# How to run?

1. cd ./webserver<br>
2. npm run start<br>

# How to deploy?

1. cd ./webserver<br>
2. copy "../ui/dist" to "./dist/views"
3. Through anyone way below:<br>
   node dist/app.js<br>
   pm2 start process.yaml<br>
