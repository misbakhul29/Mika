/**
 * Script to clean up duplicate members in workspaces
 * Run this once to fix existing duplicate data
 * 
 * Usage: node cleanup-duplicate-members.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const workspaceSchema = new mongoose.Schema({}, { strict: false });
const Workspace = mongoose.model('Workspace', workspaceSchema);

async function cleanupDuplicateMembers() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const workspaces = await Workspace.find({});
    console.log(`Found ${workspaces.length} workspaces`);

    let totalCleaned = 0;

    for (const workspace of workspaces) {
      const members = workspace.members || [];
      const uniqueMembers = [];
      const seenUserIds = new Set();

      console.log(`\nChecking workspace: ${workspace.name} (${workspace._id})`);
      console.log(`  Original members count: ${members.length}`);

      for (const member of members) {
        const userId = member.userId?.toString() || member.userId;
        
        if (!seenUserIds.has(userId)) {
          seenUserIds.add(userId);
          uniqueMembers.push(member);
        } else {
          console.log(`  - Removing duplicate member: ${userId}`);
          totalCleaned++;
        }
      }

      if (uniqueMembers.length < members.length) {
        workspace.members = uniqueMembers;
        await workspace.save();
        console.log(`  ✓ Cleaned up workspace. New members count: ${uniqueMembers.length}`);
      } else {
        console.log(`  ✓ No duplicates found`);
      }
    }

    console.log(`\n✅ Cleanup complete!`);
    console.log(`   Total duplicate members removed: ${totalCleaned}`);

    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error cleaning up duplicates:', error);
    process.exit(1);
  }
}

cleanupDuplicateMembers();
