/** Restaurant ki fixed maloomat (sirf aik branch: Iqbal Town). */
export const SITE = {
  name: 'AZFC',
  fullName: 'AZFC Pizza & Fast Food',
  address: '692-A Neelam Block, Iqbal Town, Lahore',
  phone: '+92 321 4640088',
  facebook: 'https://www.facebook.com/AZFCFASTFOOD/',
  /** Logo public/logo.png mein rakh kar yahan '/logo.png' likh dein. */
  logo: null as string | null,
};

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`AZFC ${SITE.address}`)}`;

/** Database mein kai branches hon to Iqbal Town wali chunein, warna pehli. */
export function mainBranch<T extends { id: number; name: string; address: string }>(branches: T[]): T | undefined {
  return branches.find((b) => /iqbal/i.test(`${b.name} ${b.address}`)) ?? branches[0];
}
