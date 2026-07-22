export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">

      <div className="bg-white rounded-xl shadow-lg p-10 text-center max-w-md">

        <h1 className="text-2xl font-bold text-red-600">
          Accès refusé
        </h1>

        <p className="mt-4 text-gray-600">
          Vous ne disposez pas des permissions nécessaires
          pour accéder à cette page.
        </p>

      </div>

    </div>
  );
}