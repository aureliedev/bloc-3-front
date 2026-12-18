import { expect, test } from '@playwright/test'
import { USERS, login, mockApi, mockKeycloak } from './mocks.js'

// Les prix sont affichés au format français : « 175,50 € » (espace insécable).
const price = (text) => new RegExp(text.replaceAll(' ', '\\s'))
const field = (page, label) => page.getByLabel(label, { exact: true })

const POLAROID = {
  name: 'Polaroid Land Camera',
  category: 'tech',
  label: 'Tech rétro',
  icon: '◉',
  description: 'Un appareil instantané iconique.',
}

test.describe('Gestion des items par un vendeur', () => {
  test.beforeEach(async ({ page }) => {
    await mockKeycloak(page, USERS.vendeur)
  })

  test('modifie le prix : PUT envoie l’item complet et la fiche affiche la nouvelle valeur', async ({ page }) => {
    const { writes } = await mockApi(page)
    await login(page)

    await page.goto('/produit/1')
    await expect(page.locator('.detail-price')).toHaveText(price('145,00 €'))
    await page.getByRole('link', { name: "Modifier l'item" }).click()
    await expect(page).toHaveURL(/\/vendeur\/items\/1\/modifier$/)

    // Le formulaire est prérempli avec l'item actuel.
    await expect(field(page, 'Nom')).toHaveValue(POLAROID.name)
    await expect(field(page, 'Prix (€)')).toHaveValue('145,00')

    await field(page, 'Prix (€)').fill('175,50')
    await page.getByRole('button', { name: 'Enregistrer' }).click()

    await expect(page).toHaveURL(/\/produit\/1$/)
    await expect(page.locator('.detail-price')).toHaveText(price('175,50 €'))
    expect(writes).toEqual([{ method: 'PUT', path: '/api/items/1', body: { ...POLAROID, price: 175.5 } }])
  })

  test('crée un item puis le supprime', async ({ page }) => {
    const { writes } = await mockApi(page)
    await login(page)

    await page.goto('/catalogue')
    await page.getByRole('link', { name: 'Ajouter un item' }).click()
    await expect(page).toHaveURL(/\/vendeur\/items\/nouveau$/)

    await field(page, 'Nom').fill('Game Boy')
    await field(page, 'Catégorie').selectOption('pop')
    // Choisir la catégorie propose son libellé.
    await expect(field(page, 'Libellé affiché')).toHaveValue('Pop culture')
    await field(page, 'Prix (€)').fill('120')
    await field(page, 'Icône').fill('▤')
    await field(page, 'Description').fill('La console de poche de 1989.')
    await page.getByRole('button', { name: "Créer l'item" }).click()

    await expect(page).toHaveURL(/\/produit\/3$/)
    await expect(page.getByRole('heading', { name: 'Game Boy' })).toBeVisible()
    await expect(page.locator('.detail-price')).toHaveText(price('120,00 €'))

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Supprimer' }).click()

    await expect(page).toHaveURL(/\/catalogue$/)
    await expect(page.locator('.toast')).toHaveText('Game Boy a été supprimé.')
    await expect(page.getByRole('heading', { name: 'Game Boy' })).toHaveCount(0)
    expect(writes.map(({ method, path }) => `${method} ${path}`)).toEqual(['POST /api/items', 'DELETE /api/items/3'])
    expect(writes[0].body).toEqual({
      name: 'Game Boy',
      category: 'pop',
      label: 'Pop culture',
      price: 120,
      icon: '▤',
      description: 'La console de poche de 1989.',
    })
  })

  test('une saisie invalide est refusée avec un message par champ, sans appel à l’API', async ({ page }) => {
    const { writes } = await mockApi(page)
    await login(page)
    await page.goto('/vendeur/items/1/modifier')

    const save = page.getByRole('button', { name: 'Enregistrer' })
    const priceInput = field(page, 'Prix (€)')
    const priceCases = [
      ['', 'Saisissez un prix.'],
      ['-5', 'Le prix doit être supérieur ou égal à 0.'],
      ['12,345', 'Le prix ne peut pas avoir plus de deux décimales.'],
      ['abc', 'Prix invalide : saisissez un nombre, par exemple 175 ou 175,50.'],
    ]
    for (const [value, message] of priceCases) {
      await priceInput.fill(value)
      await save.click()
      await expect(page.locator('.field-error')).toHaveText(message)
      await expect(priceInput).toHaveAttribute('aria-invalid', 'true')
    }

    await priceInput.fill('10')
    await field(page, 'Nom').fill('   ')
    await field(page, 'Icône').fill('123456789')
    await save.click()
    await expect(page.locator('.field-error')).toHaveText([
      'Le nom est obligatoire.',
      "L'icône ne peut pas dépasser 8 caractères.",
    ])

    expect(writes).toEqual([])
  })

  test('un refus de l’API (403) est présenté clairement', async ({ page }) => {
    await mockApi(page, { writeStatus: 403 })
    await login(page)
    await page.goto('/vendeur/items/1/modifier')

    await field(page, 'Prix (€)').fill('200')
    await page.getByRole('button', { name: 'Enregistrer' }).click()

    await expect(page.getByRole('alert')).toHaveText(
      "Accès refusé : votre compte n'a pas le rôle nécessaire pour cette action.",
    )
    await expect(page).toHaveURL(/\/vendeur\/items\/1\/modifier$/)
  })
})

test.describe('Items d’un autre vendeur', () => {
  test('un vendeur ne peut ni modifier ni supprimer l’item d’un autre vendeur', async ({ page }) => {
    await mockKeycloak(page, USERS.vendeur)
    const { writes } = await mockApi(page)
    await login(page)

    // Item 2 : appartient à un autre vendeur.
    await page.goto('/produit/2')
    await expect(page.getByRole('heading', { name: 'Walkman cassette' })).toBeVisible()
    await expect(page.getByRole('link', { name: "Modifier l'item" })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Supprimer' })).toHaveCount(0)

    await page.goto('/vendeur/items/2/modifier')
    await expect(page.getByRole('heading', { name: 'Modification impossible' })).toBeVisible()
    await expect(field(page, 'Prix (€)')).toHaveCount(0)
    expect(writes).toEqual([])
  })

  test('un admin modifie puis supprime l’item d’un vendeur, et peut créer un item', async ({ page }) => {
    await mockKeycloak(page, USERS.admin)
    const { writes } = await mockApi(page)
    await login(page)

    // Item 2 : appartient à un autre vendeur, l'admin peut quand même le modifier.
    await page.goto('/produit/2')
    await page.getByRole('link', { name: "Modifier l'item" }).click()
    await field(page, 'Prix (€)').fill('99,90')
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page).toHaveURL(/\/produit\/2$/)
    await expect(page.locator('.detail-price')).toHaveText(price('99,90 €'))

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Supprimer' }).click()
    await expect(page).toHaveURL(/\/catalogue$/)
    await expect(page.locator('.toast')).toHaveText('Walkman cassette a été supprimé.')
    await expect(page.getByRole('heading', { name: 'Walkman cassette' })).toHaveCount(0)

    // Création : le lien de l'en-tête et le formulaire sont accessibles à l'admin.
    await page.getByRole('navigation').getByRole('link', { name: 'Nouvel item' }).click()
    await expect(page).toHaveURL(/\/vendeur\/items\/nouveau$/)
    await expect(page.getByRole('button', { name: "Créer l'item" })).toBeVisible()

    expect(writes.map(({ method, path }) => `${method} ${path}`)).toEqual(['PUT /api/items/2', 'DELETE /api/items/2'])
  })
})

test.describe('Utilisateur sans rôle vendeur', () => {
  test('un acheteur ne voit pas les actions et ne peut pas ouvrir les pages vendeur', async ({ page }) => {
    await mockKeycloak(page, USERS.acheteur)
    const { writes } = await mockApi(page)
    await login(page)

    await page.goto('/produit/1')
    await expect(page.getByRole('heading', { name: 'Polaroid Land Camera' })).toBeVisible()
    await expect(page.getByRole('link', { name: "Modifier l'item" })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Supprimer' })).toHaveCount(0)

    for (const path of ['/vendeur/items/1/modifier', '/vendeur/items/nouveau']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { name: 'Accès réservé aux vendeurs' })).toBeVisible()
    }
    expect(writes).toEqual([])
  })

  test('un visiteur non connecté est envoyé vers la connexion Keycloak', async ({ page }) => {
    await mockKeycloak(page, USERS.acheteur)
    const { writes } = await mockApi(page)

    await page.goto('/produit/1')
    await expect(page.getByRole('heading', { name: 'Polaroid Land Camera' })).toBeVisible()
    await expect(page.getByRole('link', { name: "Modifier l'item" })).toHaveCount(0)

    await page.goto('/vendeur/items/nouveau')
    await expect(page).toHaveURL(/keycloak\.test\/.*\/auth\?/)
    expect(writes).toEqual([])
  })
})

test.describe('Connexion', () => {
  test('ramène sur la page consultée avant la connexion', async ({ page }) => {
    await mockKeycloak(page, USERS.acheteur)
    await mockApi(page)

    // login() vérifie déjà le retour sur la page de départ ; on contrôle aussi l'affichage.
    await login(page, '/produit/2')
    await expect(page.getByRole('heading', { name: 'Walkman cassette' })).toBeVisible()
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Camille' })).toBeVisible()
  })

  test('sans page d’origine, ramène sur l’accueil', async ({ page }) => {
    await mockKeycloak(page, USERS.acheteur)
    await mockApi(page)

    await page.goto('/connexion')
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await page.getByRole('link', { name: /Se connecter en tant que/ }).click()
    await page.waitForURL((url) => url.pathname === '/' && !url.searchParams.has('code'))
  })
})

test('le bouton « Se déconnecter » de l’en-tête termine la session Keycloak', async ({ page }) => {
  await mockKeycloak(page, USERS.acheteur)
  await mockApi(page)
  await login(page)

  const nav = page.getByRole('navigation')
  await expect(nav.getByRole('link', { name: 'Camille' })).toBeVisible()
  await nav.getByRole('button', { name: 'Se déconnecter' }).click()
  // Retour sur le site, déconnecté.
  await page.waitForURL((url) => url.host === 'localhost:4174' && url.pathname === '/')
  await expect(nav.getByRole('link', { name: 'Connexion' })).toBeVisible()
  await expect(nav.getByRole('button', { name: 'Se déconnecter' })).toHaveCount(0)
})
