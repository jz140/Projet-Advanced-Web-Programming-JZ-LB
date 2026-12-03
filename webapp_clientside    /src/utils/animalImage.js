import defaultAnimal from '@/assets/animals_images/default-animal.jpg'

// Photo d'un animal (ex. "Blue Whale" -> Blue_Whale.jpg), image par défaut sinon
export function getAnimalImage(species) {
  try {
    const name = typeof species === 'string' ? species.trim().replaceAll(' ', '_') : ''
    if (!name) return defaultAnimal
    return require('@/assets/animals_images/' + name + '.jpg')
  } catch (error) {
    return defaultAnimal
  }
}
