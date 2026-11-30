// Existing specials have no stored ID. The saved image keeps likes attached
// when the owner edits the caption or changes the order.
export async function gallerySpecialId(photo) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(photo));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
