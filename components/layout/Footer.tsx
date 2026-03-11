export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">JoeLyrics</h3>
            <p className="text-gray-400">
              Au commencement était la Parole
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Artistes</li>
              <li>Albums</li>
              <li>Chansons</li>
              <li>Actualités</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">À propos</h4>
            <p className="text-gray-400 text-sm">
              Plateforme dédiée aux paroles des chants gospel béninois
            </p>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} JoeLyrics. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}
