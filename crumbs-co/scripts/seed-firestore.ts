/**
 * Seeds `products` (from src/data/products.ts) and `coupons` into Firestore.
 *
 *   npm run seed:emulator   → the local emulator (project demo-crumbs)
 *   npm run seed -- --project <your-project-id>
 *        → a real project. Needs Admin credentials: run
 *          `gcloud auth application-default login`, or set
 *          GOOGLE_APPLICATION_CREDENTIALS to a service-account key file
 *          (keep that file out of git).
 *
 * Product images are generated in the browser (src/assets/art.ts), so they
 * aren't stored in Firestore.
 */
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { products } from '../src/data/products';

const args = process.argv.slice(2);
const useEmulator = args.includes('--emulator');
const projectFlag = args.indexOf('--project');
const projectId = projectFlag >= 0 ? args[projectFlag + 1] : useEmulator ? 'demo-crumbs' : undefined;

if (!projectId) {
  console.error('Pass --emulator, or --project <your-project-id>.');
  process.exit(1);
}
if (useEmulator) process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';

initializeApp({ projectId });
const db = getFirestore();

const coupons = {
  SWEET10: { label: '10% off your order', kind: 'percent', value: 10, active: true },
  FREEDEL: { label: 'Free delivery', kind: 'free_delivery', active: true },
};

async function main() {
  const batch = db.batch();
  for (const { image: _image, ...p } of products) {
    batch.set(db.collection('products').doc(p.id), { ...p, updatedAt: FieldValue.serverTimestamp() });
  }
  for (const [code, c] of Object.entries(coupons)) {
    batch.set(db.collection('coupons').doc(code), c);
  }
  await batch.commit();
  console.log(
    `Seeded ${products.length} products and ${Object.keys(coupons).length} coupons into ${projectId}${useEmulator ? ' (emulator)' : ''}.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
