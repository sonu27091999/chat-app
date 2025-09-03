import { Link, useRouteError } from "react-router-dom";

const NotFoundPage = () => {
  const error = useRouteError();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans p-5">
      <div className="bg-white w-96 p-12 rounded-3xl shadow-lg text-center">
        <h1 className="text-4xl font-extrabold text-blue-700 mb-4">
          {error?.details?.title || "404 - Page Not Found"}
        </h1>
        <p className="text-lg text-gray-600 mb-7">
          {error?.details?.message ||
            "Oops! The page you're looking for doesn’t exist."}
        </p>
        <Link
          to="/"
          className="inline-block px-8 py-4 bg-blue-700 text-white font-semibold text-lg rounded-lg hover:bg-blue-800 transition-colors duration-300"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
