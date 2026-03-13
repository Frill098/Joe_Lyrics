import { NextResponse } from 'next/server'

export class ApiResponse {
  static success(data: any, status: number = 200) {
    return NextResponse.json(data, { status })
  }

  static created(data: any) {
    return NextResponse.json(data, { status: 201 })
  }

  static error(message: string, status: number = 500) {
    return NextResponse.json({ error: message }, { status })
  }

  static badRequest(message: string = 'Requête invalide') {
    return this.error(message, 400)
  }

  static notFound(message: string = 'Ressource non trouvée') {
    return this.error(message, 404)
  }

  static conflict(message: string = 'Conflit de données') {
    return this.error(message, 409)
  }

  static unauthorized(message: string = 'Non autorisé') {
    return this.error(message, 401)
  }

  static forbidden(message: string = 'Accès interdit') {
    return this.error(message, 403)
  }
}
