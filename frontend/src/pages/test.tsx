import Head from 'next/head';

export default function TestPage() {
  return (
    <>
      <Head>
        <title>Test Page - Meera Jen Jewels</title>
      </Head>
      <div className="min-h-screen bg-gray-50 p-8">
        <h1 className="text-3xl font-bold text-gray-900">Meera Jen Jewels</h1>
        <p className="mt-4 text-gray-600">Amazon-type jewelry marketplace is working!</p>
        <div className="mt-8 p-4 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold">System Status</h2>
          <ul className="mt-4 space-y-2">
            <li>✅ Backend API: Running on port 5002</li>
            <li>✅ Frontend: Running on port 3000</li>
            <li>✅ Database: PostgreSQL with Prisma</li>
            <li>✅ Authentication: JWT-based</li>
            <li>✅ File Upload: Cloudinary ready</li>
          </ul>
        </div>
      </div>
    </>
  );
}
