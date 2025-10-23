import { createNft, fetchDigitalAsset, mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { generateSigner, keypairIdentity, percentAmount, publicKey } from "@metaplex-foundation/umi";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { airdropIfRequired, getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers";
import { clusterApiUrl, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection(clusterApiUrl("devnet"));

const user = await getKeypairFromFile();

await airdropIfRequired(
    connection,
    user.publicKey,
    1 * LAMPORTS_PER_SOL,
    0.1 * LAMPORTS_PER_SOL
);

console.log("Loaded user", user.publicKey.toBase58());

const umi = createUmi(connection.rpcEndpoint).use(mplTokenMetadata());


const umiUser = umi.eddsa.createKeypairFromSecretKey(user.secretKey);
umi.use(keypairIdentity(umiUser));

console.log("Umi instance for user");

const collectionAddress = publicKey("34YxSRxX4sKSv5sbtRZ815Qfsg7mnUt3NcNtoBezMCXt");

console.log("Creating NFT...");

const mint = generateSigner(umi);

await createNft(umi, {
    mint,
    name: 'My NFT Collection',
    uri: 'https://raw.githubusercontent.com/solana-developers/professional-education/main/labs/sample-nft-offchain-data.json',
    sellerFeeBasisPoints: percentAmount(2),
    collection: {
        key: collectionAddress,
        verified: false
    }
}).sendAndConfirm(umi);

await new Promise(resolve => setTimeout(resolve, 10000));

const createdNft = await fetchDigitalAsset(umi, mint.publicKey);

console.log(`Created NFT. Address is ${getExplorerLink("address", createdNft.mint.publicKey, "devnet")}`);


