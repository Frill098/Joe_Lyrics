#!/bin/bash

# Script pour corriger les params dans les routes Next.js 16

# Artistes
sed -i 's/{ params }: { params: { slug: string } }/{ params }: { params: Promise<{ slug: string }> }/g' app/api/artistes/\[slug\]/route.ts
sed -i '/export async function GET(/a\  try {\n    const { slug } = await params' app/api/artistes/\[slug\]/route.ts

# Articles  
sed -i 's/{ params }: { params: { slug: string } }/{ params }: { params: Promise<{ slug: string }> }/g' app/api/articles/\[slug\]/route.ts

echo "Params fixed!"
