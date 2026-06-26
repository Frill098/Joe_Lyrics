// Script ponctuel : applique le même mot de passe à TOUS les utilisateurs.
// Ne modifie que le champ `mot_de_passe` de la table utilisateur.
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()
const COMMON_PASSWORD = 'Password123'

async function main() {
  const hashed = await hash(COMMON_PASSWORD, 10)

  const before = await prisma.utilisateur.findMany({
    select: { id_utilisateur: true, email: true, role: true },
    orderBy: { id_utilisateur: 'asc' },
  })

  console.log(`Utilisateurs trouvés : ${before.length}`)

  const result = await prisma.utilisateur.updateMany({
    data: { mot_de_passe: hashed },
  })

  console.log(`Mots de passe mis à jour : ${result.count}`)
  console.log(`\nNouveau mot de passe pour tous : ${COMMON_PASSWORD}\n`)
  before.forEach(u =>
    console.log(`  [${u.role}] ${u.email} (id ${u.id_utilisateur})`)
  )
}

main()
  .catch((e) => {
    console.error('Erreur:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
