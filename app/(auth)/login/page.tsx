import { LoginButton } from "@/components/auth/LoginButton";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="flex flex-col items-center w-full max-w-[360px] px-6">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">&lt;/&gt;</span>
          </div>
          <span className="text-gray-900 text-lg">
            <span className="font-semibold">Career </span>
            <span className="font-bold">Jobs Engine</span>
          </span>
        </div>

        {/* Card */}
        <div className="w-full border border-gray-200 rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">
            Bienvenido
          </h1>
          <p className="text-sm text-gray-500 text-center mb-8">
            Vacantes Front-end Senior en México, personalizadas con IA
          </p>

          <LoginButton />

          <p className="text-xs text-gray-400 text-center mt-6 leading-relaxed">
            Al continuar aceptas que usemos tu cuenta de Google
            solo para identificarte en la app.
          </p>
        </div>
      </div>
    </div>
  );
}
