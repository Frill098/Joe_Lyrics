import Link from 'next/link'

export default function AuthLogo() {
  return (
    <Link href="/" className="flex items-center gap-3 justify-center mb-8 group">
      <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center text-white font-bold text-2xl group-hover:scale-105 transition-transform shadow-lg">
        J
      </div>
      <div>
        <span className="text-3xl font-bold text-blue-900 block">JoeLyrics</span>
        <span className="text-xs text-gray-600 flex items-center gap-1">
          <span className="inline-block w-4 h-3 bg-gradient-to-b from-green-500 via-yellow-400 to-red-500 rounded-sm"></span>
          Au commencement était la Parole
        </span>
      </div>
    </Link>
  )
}
