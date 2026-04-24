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

// Helper functions pour une utilisation plus simple
export function apiSuccess(data: any, message?: string, status: number = 200) {
  if (message) {
    return NextResponse.json({ success: true, message, data }, { status })
  }
  return NextResponse.json({ data }, { status })
}

export function apiError(message: string, status: number = 500, errors?: any) {
  const response: any = { error: message }
  if (errors) {
    response.errors = errors
  }
  return NextResponse.json(response, { status })
}
