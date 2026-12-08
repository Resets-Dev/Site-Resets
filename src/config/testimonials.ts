export interface ClientTestimonial {
  id: string;
  clientName: string;
  company: string;
  quote: string;
  photoUrl?: string;
  externalRatingLabel?: string;
  externalRatingUrl?: string;
  published: boolean;
  createdAt: string;
}

// Não inserir depoimentos fictícios.
// Depoimentos reais e autorizados podem ser cadastrados aqui ou via Painel Administrativo.
export const defaultTestimonials: ClientTestimonial[] = [];
