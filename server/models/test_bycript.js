import bcrypt from 'bcrypt';

bcrypt.hash('password123', 12).then(hash => {
  console.log('New hash:', hash);
});
