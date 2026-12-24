require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const { toDateString, shiftDay } = require("../src/utils/streak");

jest.setTimeout(30000);

const TEST_DB = "habitflow_test";

const userOne = { name: "User One", email: "one@test.com", password: "123456" };
const userTwo = { name: "User Two", email: "two@test.com", password: "123456" };

let tokenOne;
let tokenTwo;
let habitId;

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: TEST_DB });
  if (mongoose.connection.name === TEST_DB) {
    await mongoose.connection.dropDatabase();
  }
});

afterAll(async () => {
  if (mongoose.connection.name === TEST_DB) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

describe("Auth API", () => {
  test("registers a new user and returns a token", async () => {
    const res = await request(app).post("/api/auth/register").send(userOne);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(userOne.email);
    expect(res.body.user.password).toBeUndefined();
    tokenOne = res.body.token;
  });

  test("rejects a duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send(userOne);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Email already registered");
  });

  test("rejects invalid registration data", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "bad", password: "1" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveLength(3);
  });

  test("logs in with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: userOne.email, password: userOne.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("rejects a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: userOne.email, password: "wrongpass" });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid email or password");
  });

  test("blocks /me without a token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  test("returns the user for /me with a token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set(authHeader(tokenOne));
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe(userOne.name);
  });
});

describe("Habit API", () => {
  beforeAll(async () => {
    const res = await request(app).post("/api/auth/register").send(userTwo);
    tokenTwo = res.body.token;
  });

  test("rejects habit routes without a token", async () => {
    const res = await request(app).get("/api/habits");
    expect(res.status).toBe(401);
  });

  test("creates a habit", async () => {
    const res = await request(app)
      .post("/api/habits")
      .set(authHeader(tokenOne))
      .send({ title: "Drink water", description: "8 glasses" });
    expect(res.status).toBe(201);
    expect(res.body.habit.title).toBe("Drink water");
    expect(res.body.habit.completedToday).toBe(false);
    expect(res.body.habit.currentStreak).toBe(0);
    habitId = res.body.habit.id;
  });

  test("rejects a habit with an empty title", async () => {
    const res = await request(app)
      .post("/api/habits")
      .set(authHeader(tokenOne))
      .send({ title: "" });
    expect(res.status).toBe(400);
  });

  test("lists only the logged-in user's habits", async () => {
    const one = await request(app).get("/api/habits").set(authHeader(tokenOne));
    const two = await request(app).get("/api/habits").set(authHeader(tokenTwo));
    expect(one.body.count).toBe(1);
    expect(two.body.count).toBe(0);
  });

  test("ticks a habit off for today", async () => {
    const res = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set(authHeader(tokenOne))
      .send({});
    expect(res.status).toBe(200);
    expect(res.body.habit.completedToday).toBe(true);
    expect(res.body.habit.currentStreak).toBe(1);
  });

  test("un-ticks the habit when toggled again", async () => {
    const res = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set(authHeader(tokenOne))
      .send({});
    expect(res.body.habit.completedToday).toBe(false);
    expect(res.body.habit.currentStreak).toBe(0);
  });

  test("builds a streak from consecutive days", async () => {
    const today = toDateString();
    const toggle = (date) =>
      request(app)
        .post(`/api/habits/${habitId}/toggle`)
        .set(authHeader(tokenOne))
        .send(date ? { date } : {});

    await toggle(shiftDay(today, -2));
    const yesterday = await toggle(shiftDay(today, -1));
    expect(yesterday.body.habit.currentStreak).toBe(2);

    const todayRes = await toggle();
    expect(todayRes.body.habit.currentStreak).toBe(3);
    expect(todayRes.body.habit.longestStreak).toBe(3);
  });

  test("rejects a future date", async () => {
    const res = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set(authHeader(tokenOne))
      .send({ date: shiftDay(toDateString(), 5) });
    expect(res.status).toBe(400);
  });

  test("rejects a badly formatted date", async () => {
    const res = await request(app)
      .post(`/api/habits/${habitId}/toggle`)
      .set(authHeader(tokenOne))
      .send({ date: "22-12-2026" });
    expect(res.status).toBe(400);
  });

  test("updates a habit", async () => {
    const res = await request(app)
      .put(`/api/habits/${habitId}`)
      .set(authHeader(tokenOne))
      .send({ title: "Drink 3L water" });
    expect(res.status).toBe(200);
    expect(res.body.habit.title).toBe("Drink 3L water");
  });

  test("returns correct stats", async () => {
    const res = await request(app)
      .get("/api/habits/stats")
      .set(authHeader(tokenOne));
    expect(res.status).toBe(200);
    expect(res.body.stats.totalHabits).toBe(1);
    expect(res.body.stats.completedToday).toBe(1);
    expect(res.body.stats.bestCurrentStreak).toBe(3);
  });

  test("does not let another user edit the habit", async () => {
    const res = await request(app)
      .put(`/api/habits/${habitId}`)
      .set(authHeader(tokenTwo))
      .send({ title: "hacked" });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Habit not found");
  });

  test("does not let another user delete the habit", async () => {
    const res = await request(app)
      .delete(`/api/habits/${habitId}`)
      .set(authHeader(tokenTwo));
    expect(res.status).toBe(404);
  });

  test("rejects an invalid habit id", async () => {
    const res = await request(app)
      .put("/api/habits/abc")
      .set(authHeader(tokenOne))
      .send({ title: "x" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid ID format");
  });

  test("deletes the owner's habit", async () => {
    const res = await request(app)
      .delete(`/api/habits/${habitId}`)
      .set(authHeader(tokenOne));
    expect(res.status).toBe(200);

    const list = await request(app)
      .get("/api/habits")
      .set(authHeader(tokenOne));
    expect(list.body.count).toBe(0);
  });
});
