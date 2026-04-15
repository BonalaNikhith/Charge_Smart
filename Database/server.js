const mongoose = require('mongoose');
const dotenv = require('dotenv');
const express = require('express');
const userRouter = require('./routes/userRoute');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(
  bodyParser.urlencoded({
    extended: true,
  })
);
app.use(express.json());
// app.use(bodyParser.raw({ type: '*/*' }));

dotenv.config({ path: './config.env' });

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`App running on port ${port}...`);
});

app.get('/', (req, res) => {
  res.status(200).send('Hello from the server side!');
});

app.use('/user', userRouter);

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    status: err.status || 'error',
    message: err.message || 'Something went wrong',
  });
});

if (!process.env.DATABASE) {
  console.warn('DATABASE is not configured. Auth routes will not work until it is set.');
} else {
  const DB = process.env.DATABASE.replace(
    '<PASSWORD>',
    process.env.DATABASE_PASSWORD || ''
  );

  mongoose
    .connect(DB, {
      useUnifiedTopology: true,
      useNewUrlParser: true,
      useCreateIndex: true,
      useFindAndModify: false,
      serverSelectionTimeoutMS: 8000,
    })
    .then(() => console.log('DB connection successful!'))
    .catch((err) => {
      console.error('DB connection failed:', err.message);
    });
}
