// User Role Enum - Must match backend enum values exactly
export enum Role {
  ADMIN = 'ADMIN',
  SUPERVISEUR_LOGISTIQUE = 'SUPERVISEUR_LOGISTIQUE',
  CHEF_PRODUCTION = 'CHEF_PRODUCTION',
  SUPERVISEUR_LIVRAISONS = 'SUPERVISEUR_LIVRAISONS',
  GESTIONNAIRE_COMMERCIAL = 'GESTIONNAIRE_COMMERCIAL',
  SUPERVISEUR_PRODUCTION = 'SUPERVISEUR_PRODUCTION',
  GESTIONNAIRE_APPROVISIONNEMENT = 'GESTIONNAIRE_APPROVISIONNEMENT',
  PLANIFICATEUR = 'PLANIFICATEUR',
  RESPONSABLE_ACHATS = 'RESPONSABLE_ACHATS',
  RESPONSABLE_LOGISTIQUE = 'RESPONSABLE_LOGISTIQUE'
}

// User Request DTO (for create/update operations)
export interface UserRequestDTO {
  idUser?: number;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: Role;
}

// User Response DTO (received from backend)
export interface UserResponseDTO {
  idUser: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

