const { describe, it, before, after, beforeEach } = require('node:test');
const fs = require('node:fs');
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require('@firebase/rules-unit-testing');

const PROJECT_ID = 'gen-lang-client-0535983833';
const DATABASE_ID = 'ai-studio-android-munnatoo-c23e8437-1df9-4ee5-b181-cddf83f8401d';
const ALICE_UID = 'user_alice_123';
const BOB_UID = 'user_bob_456';

let testEnv;

function getDb(context) {
  return context.firestore({ databaseId: DATABASE_ID });
}

function validUserProfilePayload(serverTimestamp) {
  return {
    displayName: 'Munna Creator',
    email: 'munna@example.com',
    photoUrl: 'https://example.com/avatar.png',
    preferredLanguage: 'te',
    migratedLocalData: false,
    createdAt: serverTimestamp,
    updatedAt: serverTimestamp,
  };
}

function validCharacterPayload(serverTimestamp) {
  return {
    name: 'Munna (మున్నా)',
    gender: 'BOY',
    skinTone: 4293241212,
    hairStyle: 'SHORT_SPIKY',
    hairColor: 4279899682,
    eyeStyle: 'SPARKLE',
    eyeColor: 4280424468,
    eyebrowStyle: 'HAPPY',
    noseStyle: 'BUTTON',
    mouthStyle: 'BIG_GRIN',
    outfitType: 'TSHIRT_PANTS',
    outfitPrimaryColor: 4282285050,
    outfitSecondaryColor: 4280825190,
    shoeStyle: 'SNEAKERS',
    shoeColor: 4294930499,
    accessory: 'BACKPACK',
    expression: 'HAPPY',
    createdAt: serverTimestamp,
    updatedAt: serverTimestamp,
  };
}

function validProjectPayload(serverTimestamp) {
  return {
    name: 'మా ఊరి కథ — Our Telugu Village',
    description: 'Sample 3-scene Telugu animated village story.',
    aspectRatio: 'PORTRAIT_9_16',
    fps: 12,
    sceneCount: 1,
    createdAt: serverTimestamp,
    updatedAt: serverTimestamp,
  };
}

function validScenePayload(serverTimestamp) {
  return {
    orderIndex: 0,
    title: 'సీన్ 1: ఉదయం గ్రామం',
    backgroundId: 'INDIAN_VILLAGE',
    nightMode: false,
    customBackgroundPath: '',
    durationSeconds: 6,
    narration: 'ఒక అందమైన పల్లెటూరిలో ఉదయాన్నే సూర్యుడు ఉదయించాడు.',
    characters: [
      {
        characterId: 'sample_char_munna',
        posX: 0.3,
        posY: 0.8,
        scale: 1.0,
        facingRight: true,
        animationType: 'TALKING',
        expression: 'HAPPY',
      },
    ],
    dialogues: [
      {
        dialogueId: 'dlg_1',
        characterId: 'sample_char_munna',
        speakerName: 'Munna (మున్నా)',
        text: 'శుభోదయం లక్ష్మి!',
        narrationLine: false,
        languageCode: 'te-IN',
        voiceGender: 'MALE',
        voiceName: '',
        pitch: 1.15,
        speechRate: 0.95,
      },
    ],
    createdAt: serverTimestamp,
    updatedAt: serverTimestamp,
  };
}

describe('Munna Toons Studio Firestore Security Rules', () => {
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        host: '127.0.0.1',
        port: 8085,
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  after(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  it('allows owner CRUD on user profile while blocking unauthenticated, cross-user, and list access', async () => {
    const aliceDb = getDb(testEnv.authenticatedContext(ALICE_UID));
    const bobDb = getDb(testEnv.authenticatedContext(BOB_UID));
    const unauthDb = getDb(testEnv.unauthenticatedContext());

    const serverTs = new Date();
    const aliceRef = aliceDb.collection('users').doc(ALICE_UID);

    await assertSucceeds(aliceRef.set(validUserProfilePayload(serverTs)));
    await assertSucceeds(aliceRef.get());

    // Owner update preserving createdAt
    await assertSucceeds(
      aliceRef.update({
        preferredLanguage: 'en',
        migratedLocalData: true,
        updatedAt: serverTs,
      })
    );

    // Owner cannot mutate createdAt
    await assertFails(
      aliceRef.update({
        createdAt: new Date(Date.now() - 60000),
        updatedAt: serverTs,
      })
    );

    // Listing root users collection is forbidden
    await assertFails(aliceDb.collection('users').get());

    // Cross-user and unauthenticated access denied
    await assertFails(bobDb.collection('users').doc(ALICE_UID).get());
    await assertFails(bobDb.collection('users').doc(ALICE_UID).update({ preferredLanguage: 'en', updatedAt: serverTs }));
    await assertFails(unauthDb.collection('users').doc(ALICE_UID).get());
    await assertFails(unauthDb.collection('users').doc(ALICE_UID).set(validUserProfilePayload(serverTs)));

    await assertSucceeds(aliceRef.delete());
  });

  it('allows owner CRUD and listing on characters and rejects invalid or cross-user payloads', async () => {
    const aliceDb = getDb(testEnv.authenticatedContext(ALICE_UID));
    const bobDb = getDb(testEnv.authenticatedContext(BOB_UID));
    const unauthDb = getDb(testEnv.unauthenticatedContext());
    const now = new Date();

    const charRef = aliceDb.collection('users').doc(ALICE_UID).collection('characters').doc('sample_char_munna');
    await assertSucceeds(charRef.set(validCharacterPayload(now)));
    await assertSucceeds(charRef.get());
    await assertSucceeds(aliceDb.collection('users').doc(ALICE_UID).collection('characters').get());

    // Valid update without touching createdAt
    await assertSucceeds(charRef.update({ name: 'Munna Hero', updatedAt: now }));

    // Reject extra unexpected field (e.g. id or role)
    await assertFails(
      aliceDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('characters')
        .doc('bad_char_1')
        .set({ ...validCharacterPayload(now), id: 'bad_char_1' })
    );

    // Reject invalid gender enum
    await assertFails(
      aliceDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('characters')
        .doc('bad_char_2')
        .set({ ...validCharacterPayload(now), gender: 'ROBOT' })
    );

    // Cross-user and unauth rejected
    await assertFails(bobDb.collection('users').doc(ALICE_UID).collection('characters').get());
    await assertFails(bobDb.collection('users').doc(ALICE_UID).collection('characters').doc('sample_char_munna').delete());
    await assertFails(unauthDb.collection('users').doc(ALICE_UID).collection('characters').get());

    await assertSucceeds(charRef.delete());
  });

  it('allows owner CRUD on projects and nested scenes while enforcing strict schema and isolation', async () => {
    const aliceDb = getDb(testEnv.authenticatedContext(ALICE_UID));
    const bobDb = getDb(testEnv.authenticatedContext(BOB_UID));
    const now = new Date();

    const projRef = aliceDb.collection('users').doc(ALICE_UID).collection('projects').doc('sample_proj_telugu_village');
    const sceneRef = projRef.collection('scenes').doc('scene_village_morning');

    await assertSucceeds(projRef.set(validProjectPayload(now)));
    await assertSucceeds(sceneRef.set(validScenePayload(now)));

    await assertSucceeds(aliceDb.collection('users').doc(ALICE_UID).collection('projects').get());
    await assertSucceeds(projRef.collection('scenes').get());

    // Valid updates preserving createdAt
    await assertSucceeds(projRef.update({ name: 'మా ఊరి కథ 2', sceneCount: 2, updatedAt: now }));
    await assertSucceeds(sceneRef.update({ nightMode: true, orderIndex: 1, updatedAt: now }));

    // Invalid project fps & aspectRatio rejected
    await assertFails(
      aliceDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('projects')
        .doc('bad_proj')
        .set({ ...validProjectPayload(now), fps: 120 })
    );
    await assertFails(
      aliceDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('projects')
        .doc('bad_proj_2')
        .set({ ...validProjectPayload(now), aspectRatio: '4:3' })
    );

    // Invalid scene duration & background rejected
    await assertFails(
      projRef.collection('scenes').doc('bad_scene').set({ ...validScenePayload(now), durationSeconds: 0 })
    );
    await assertFails(
      projRef.collection('scenes').doc('bad_scene_2').set({ ...validScenePayload(now), backgroundId: 'MARS' })
    );

    // Cross-user scene read/write denied
    await assertFails(
      bobDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('projects')
        .doc('sample_proj_telugu_village')
        .collection('scenes')
        .get()
    );
    await assertFails(
      bobDb
        .collection('users')
        .doc(ALICE_UID)
        .collection('projects')
        .doc('sample_proj_telugu_village')
        .collection('scenes')
        .doc('scene_village_morning')
        .delete()
    );

    // Global default deny on unknown collection
    await assertFails(aliceDb.collection('unlisted_collection').doc('doc1').set({ foo: 'bar' }));

    await assertSucceeds(sceneRef.delete());
    await assertSucceeds(projRef.delete());
  });
});
