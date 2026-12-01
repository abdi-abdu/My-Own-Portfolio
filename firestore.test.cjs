/**
 * Firestore Security Rules Tests
 * 
 * Tests the portfolio Firestore security rules against the local emulator.
 * Run with: npm run test:firestore
 * 
 * IMPORTANT: This only tests against the local emulator. Production is not contacted.
 */

const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require('@firebase/rules-unit-testing');
const { setDoc, getDoc, getDocs, updateDoc, deleteDoc, collection, doc, query, where, serverTimestamp } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

const PROJECT_ID = 'portfolio-de830-test';
const ADMIN_EMAIL = 'abdulazizabdulmenan6695@gmail.com';

let testEnv;
let testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  failures: []
};

// Helper to create authenticated context
function getAuthContext(email = null) {
  if (!email) {
    return testEnv.unauthenticatedContext();
  }
  return testEnv.authenticatedContext('test-uid', { email });
}

// Test runner helper
async function runTest(name, testFn) {
  testResults.total++;
  try {
    await testFn();
    testResults.passed++;
    console.log(`✓ ${name}`);
  } catch (error) {
    testResults.failed++;
    testResults.failures.push({ name, error: error.message });
    console.log(`✗ ${name}`);
    console.log(`  Error: ${error.message}`);
  }
}

// Main test execution
async function runAllTests() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('Firestore Security Rules Test Suite');
  console.log('═══════════════════════════════════════════════════════════\n');

  // Initialize test environment
  console.log('⚙️  Initializing test environment...');
  const rulesPath = path.join(__dirname, 'firestore.rules');
  const rules = fs.readFileSync(rulesPath, 'utf8');

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: 'localhost',
      port: 8080,
    },
  });
  console.log('✓ Test environment initialized\n');

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PROJECTS COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('Testing Projects Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can read projects', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'projects', 'test-project'), {
      title: 'Test Project',
      description: 'Test Description',
    });

    const db = getAuthContext().firestore();
    const projectRef = doc(db, 'projects', 'test-project');
    await assertSucceeds(getDoc(projectRef));
  });

  await runTest('Public users cannot create projects', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const projectRef = doc(db, 'projects', 'new-project');
    await assertFails(setDoc(projectRef, { title: 'Unauthorized Project' }));
  });

  await runTest('Public users cannot update projects', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'projects', 'test-project'), { title: 'Original Title' });

    const db = getAuthContext().firestore();
    const projectRef = doc(db, 'projects', 'test-project');
    await assertFails(updateDoc(projectRef, { title: 'Hacked Title' }));
  });

  await runTest('Public users cannot delete projects', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'projects', 'test-project'), { title: 'Test' });

    const db = getAuthContext().firestore();
    const projectRef = doc(db, 'projects', 'test-project');
    await assertFails(deleteDoc(projectRef));
  });

  await runTest('Admin can create projects', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const projectRef = doc(db, 'projects', 'admin-project');
    await assertSucceeds(setDoc(projectRef, { title: 'Admin Project' }));
  });

  await runTest('Admin can update projects', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const projectRef = doc(db, 'projects', 'test-project');
    await setDoc(projectRef, { title: 'Original' });
    await assertSucceeds(updateDoc(projectRef, { title: 'Updated' }));
  });

  await runTest('Admin can delete projects', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const projectRef = doc(db, 'projects', 'test-project');
    await setDoc(projectRef, { title: 'Test' });
    await assertSucceeds(deleteDoc(projectRef));
  });

  await runTest('Non-admin authenticated users cannot create projects', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext('regular@example.com').firestore();
    const projectRef = doc(db, 'projects', 'unauthorized-project');
    await assertFails(setDoc(projectRef, { title: 'Unauthorized' }));
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // BLOG POSTS COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('\nTesting Blog Posts Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can read published blog posts', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'blogPosts', 'published-post'), {
      title: 'Published Post',
      content: 'Content',
      published: true,
    });

    const db = getAuthContext().firestore();
    const postRef = doc(db, 'blogPosts', 'published-post');
    await assertSucceeds(getDoc(postRef));
  });

  await runTest('Public users CANNOT read unpublished blog posts', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'blogPosts', 'draft-post'), {
      title: 'Draft Post',
      content: 'Secret content',
      published: false,
    });

    const db = getAuthContext().firestore();
    const postRef = doc(db, 'blogPosts', 'draft-post');
    await assertFails(getDoc(postRef));
  });

  await runTest('Public users cannot create blog posts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const postRef = doc(db, 'blogPosts', 'new-post');
    await assertFails(setDoc(postRef, { title: 'Unauthorized Post', published: true }));
  });

  await runTest('Admin can read unpublished blog posts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const postRef = doc(db, 'blogPosts', 'draft-post');
    await setDoc(postRef, { title: 'Draft', published: false });
    await assertSucceeds(getDoc(postRef));
  });

  await runTest('Admin can create blog posts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const postRef = doc(db, 'blogPosts', 'new-post');
    await assertSucceeds(setDoc(postRef, { title: 'New Post', published: false }));
  });

  await runTest('Admin can update blog posts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const postRef = doc(db, 'blogPosts', 'test-post');
    await setDoc(postRef, { title: 'Original', published: false });
    await assertSucceeds(updateDoc(postRef, { title: 'Updated' }));
  });

  await runTest('Admin can delete blog posts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const postRef = doc(db, 'blogPosts', 'test-post');
    await setDoc(postRef, { title: 'Test', published: false });
    await assertSucceeds(deleteDoc(postRef));
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // CONTACTS COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('\nTesting Contacts Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can create valid contact submissions', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertSucceeds(setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with invalid email format', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'invalid-email',
      message: 'Message',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with missing @ in email', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'invalidemail.com',
      message: 'Message',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with name too long (>100 chars)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'A'.repeat(101),
      email: 'john@example.com',
      message: 'This is a valid message',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with message too long (>2000 chars)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'A'.repeat(2001),
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with message too short (<10 chars)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Short',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected with unexpected extra field', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message',
      subject: 'Extra field not allowed',
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Contact submission rejected if read is not false initially', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Message',
      createdAt: serverTimestamp(),
      read: true,
    }));
  });

  await runTest('Admin CANNOT bypass contact validation (no special privileges)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    // Admin must pass the same validation as public users
    await assertFails(setDoc(contactRef, {
      name: 'A', // Too short (min 1 is allowed, but let's test with invalid email)
      email: 'invalid', // Invalid email format
      message: 'Short', // Too short (min 10 chars)
      createdAt: serverTimestamp(),
      read: false,
    }));
  });

  await runTest('Public users cannot read contacts', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'contacts', 'test-contact'), {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });

    const db = getAuthContext().firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await assertFails(getDoc(contactRef));
  });

  await runTest('Admin can read contacts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });
    await assertSucceeds(getDoc(contactRef));
  });

  await runTest('Admin can mark contact as read using diff() validation', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });
    await assertSucceeds(updateDoc(contactRef, { read: true }));
  });

  await runTest('Admin CANNOT mark contact as unread (one-way transition)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    // First create with read=false
    await setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });
    // Mark as read
    await updateDoc(contactRef, { read: true });
    // Attempting to mark as unread should fail (one-way transition)
    await assertFails(updateDoc(contactRef, { read: false }));
  });

  await runTest('Admin cannot modify other contact fields (only read)', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });
    await assertFails(updateDoc(contactRef, { name: 'Jane Doe' }));
  });

  await runTest('Admin can delete contacts', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const contactRef = doc(db, 'contacts', 'test-contact');
    await setDoc(contactRef, {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'This is a test message with sufficient length',
      createdAt: serverTimestamp(),
      read: false,
    });
    await assertSucceeds(deleteDoc(contactRef));
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SETTINGS COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('\nTesting Settings Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can read settings', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'settings', 'general'), { siteName: 'Portfolio' });

    const db = getAuthContext().firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await assertSucceeds(getDoc(settingsRef));
  });

  await runTest('Public users cannot create settings', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await assertFails(setDoc(settingsRef, { siteName: 'Hacked' }));
  });

  await runTest('Public users cannot update settings', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'settings', 'general'), { siteName: 'Portfolio' });

    const db = getAuthContext().firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await assertFails(updateDoc(settingsRef, { siteName: 'Hacked' }));
  });

  await runTest('Admin can create settings', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await assertSucceeds(setDoc(settingsRef, { siteName: 'Portfolio' }));
  });

  await runTest('Admin can update settings', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await setDoc(settingsRef, { siteName: 'Portfolio' });
    await assertSucceeds(updateDoc(settingsRef, { siteName: 'Updated' }));
  });

  await runTest('Admin can delete settings', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const settingsRef = doc(db, 'settings', 'general');
    await setDoc(settingsRef, { siteName: 'Portfolio' });
    await assertSucceeds(deleteDoc(settingsRef));
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SERVICES COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('\nTesting Services Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can read services', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'services', 'test-service'), { title: 'Web Dev', published: true });

    const db = getAuthContext().firestore();
    const serviceRef = doc(db, 'services', 'test-service');
    await assertSucceeds(getDoc(serviceRef));
  });

  await runTest('Public users cannot create services', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const serviceRef = doc(db, 'services', 'new-service');
    await assertFails(setDoc(serviceRef, { title: 'Unauthorized Service', published: true }));
  });

  await runTest('Public users cannot update services', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'services', 'test-service'), { title: 'Original', published: true });

    const db = getAuthContext().firestore();
    const serviceRef = doc(db, 'services', 'test-service');
    await assertFails(updateDoc(serviceRef, { title: 'Hacked' }));
  });

  await runTest('Admin can create services', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const serviceRef = doc(db, 'services', 'new-service');
    await assertSucceeds(setDoc(serviceRef, { title: 'New Service', published: false }));
  });

  await runTest('Admin can update services', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const serviceRef = doc(db, 'services', 'test-service');
    await setDoc(serviceRef, { title: 'Original', published: false });
    await assertSucceeds(updateDoc(serviceRef, { title: 'Updated' }));
  });

  await runTest('Admin can delete services', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const serviceRef = doc(db, 'services', 'test-service');
    await setDoc(serviceRef, { title: 'Test', published: false });
    await assertSucceeds(deleteDoc(serviceRef));
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // EXPERIENCES COLLECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  console.log('\nTesting Experiences Collection');
  console.log('───────────────────────────────────────────────────────────');

  await runTest('Public users can read experiences', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'experiences', 'test-exp'), { company: 'Acme Corp', published: true });

    const db = getAuthContext().firestore();
    const expRef = doc(db, 'experiences', 'test-exp');
    await assertSucceeds(getDoc(expRef));
  });

  await runTest('Public users cannot create experiences', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext().firestore();
    const expRef = doc(db, 'experiences', 'new-exp');
    await assertFails(setDoc(expRef, { company: 'Unauthorized', published: true }));
  });

  await runTest('Public users cannot update experiences', async () => {
    await testEnv.clearFirestore();
    const adminDb = getAuthContext(ADMIN_EMAIL).firestore();
    await setDoc(doc(adminDb, 'experiences', 'test-exp'), { company: 'Original', published: true });

    const db = getAuthContext().firestore();
    const expRef = doc(db, 'experiences', 'test-exp');
    await assertFails(updateDoc(expRef, { company: 'Hacked' }));
  });

  await runTest('Admin can create experiences', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const expRef = doc(db, 'experiences', 'new-exp');
    await assertSucceeds(setDoc(expRef, { company: 'New Company', published: false }));
  });

  await runTest('Admin can update experiences', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const expRef = doc(db, 'experiences', 'test-exp');
    await setDoc(expRef, { company: 'Original', published: false });
    await assertSucceeds(updateDoc(expRef, { company: 'Updated' }));
  });

  await runTest('Admin can delete experiences', async () => {
    await testEnv.clearFirestore();
    const db = getAuthContext(ADMIN_EMAIL).firestore();
    const expRef = doc(db, 'experiences', 'test-exp');
    await setDoc(expRef, { company: 'Test', published: false });
    await assertSucceeds(deleteDoc(expRef));
  });

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('Test Results');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Total Tests:  ${testResults.total}`);
  console.log(`Passed:       ${testResults.passed} ✓`);
  console.log(`Failed:       ${testResults.failed} ✗`);
  console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  if (testResults.failures.length > 0) {
    console.log('\n───────────────────────────────────────────────────────────');
    console.log('Failed Tests:');
    testResults.failures.forEach(({ name, error }) => {
      console.log(`  ✗ ${name}`);
      console.log(`    ${error}`);
    });
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('⚠️  IMPORTANT: All tests executed against LOCAL EMULATOR');
  console.log('⚠️  Production Firestore was NOT contacted');
  console.log('═══════════════════════════════════════════════════════════\n');

  await testEnv.cleanup();
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run all tests
runAllTests().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});
