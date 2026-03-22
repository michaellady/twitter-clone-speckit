import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const password = await bcrypt.hash("password123", 12);

  const alice = await prisma.user.upsert({
    where: { username: "alice" },
    update: {},
    create: {
      username: "alice",
      email: "alice@example.com",
      passwordHash: password,
      displayName: "Alice Johnson",
      bio: "Software engineer & coffee enthusiast",
    },
  });

  const bob = await prisma.user.upsert({
    where: { username: "bob" },
    update: {},
    create: {
      username: "bob",
      email: "bob@example.com",
      passwordHash: password,
      displayName: "Bob Smith",
      bio: "Product designer. Making things look good.",
    },
  });

  const charlie = await prisma.user.upsert({
    where: { username: "charlie" },
    update: {},
    create: {
      username: "charlie",
      email: "charlie@example.com",
      passwordHash: password,
      displayName: "Charlie Brown",
      bio: "I write code and walk dogs.",
    },
  });

  const diana = await prisma.user.upsert({
    where: { username: "diana" },
    update: {},
    create: {
      username: "diana",
      email: "diana@example.com",
      passwordHash: password,
      displayName: "Diana Prince",
      bio: "Tech lead. Building the future.",
    },
  });

  // Tweets
  const tweets = [
    { content: "Just set up this new social platform! Feels great to be here.", authorId: alice.id },
    { content: "Working on a new design system. Minimalism is key.", authorId: bob.id },
    { content: "My dog just learned a new trick! So proud.", authorId: charlie.id },
    { content: "Shipped a major feature today. Team effort!", authorId: diana.id },
    { content: "Hot take: tabs > spaces. Fight me.", authorId: alice.id },
    { content: "Just discovered an amazing coffee shop downtown. The latte art is incredible.", authorId: bob.id },
    { content: "Anyone else find debugging more satisfying than writing new code?", authorId: charlie.id },
    { content: "Reading 'Designing Data-Intensive Applications'. Highly recommend!", authorId: diana.id },
    { content: "Weekend project: building a Twitter clone. How meta.", authorId: alice.id },
    { content: "The best code is the code you don't write.", authorId: diana.id },
  ];

  for (const tweet of tweets) {
    await prisma.tweet.create({ data: tweet });
  }

  // Follows
  await prisma.follow.createMany({
    data: [
      { followerId: alice.id, followingId: bob.id },
      { followerId: alice.id, followingId: charlie.id },
      { followerId: bob.id, followingId: alice.id },
      { followerId: bob.id, followingId: diana.id },
      { followerId: charlie.id, followingId: alice.id },
      { followerId: charlie.id, followingId: diana.id },
      { followerId: diana.id, followingId: alice.id },
      { followerId: diana.id, followingId: bob.id },
      { followerId: diana.id, followingId: charlie.id },
    ],
    skipDuplicates: true,
  });

  // Some likes
  const allTweets = await prisma.tweet.findMany();
  if (allTweets.length >= 4) {
    await prisma.like.createMany({
      data: [
        { userId: bob.id, tweetId: allTweets[0].id },
        { userId: charlie.id, tweetId: allTweets[0].id },
        { userId: diana.id, tweetId: allTweets[0].id },
        { userId: alice.id, tweetId: allTweets[1].id },
        { userId: alice.id, tweetId: allTweets[3].id },
        { userId: bob.id, tweetId: allTweets[4].id },
      ],
      skipDuplicates: true,
    });

    // Update like counts
    for (const t of allTweets) {
      const count = await prisma.like.count({ where: { tweetId: t.id } });
      await prisma.tweet.update({
        where: { id: t.id },
        data: { likeCount: count },
      });
    }
  }

  console.log("Seeding complete!");
  console.log("Users: alice, bob, charlie, diana (password: password123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
