import { findMetadataPda, mplTokenMetadata, verifyCollectionV1 } from "@metaplex-foundation/mpl-token-metadata";
import { generateSigner, keypairIdentity, publicKey } from "@metaplex-foundation/umi";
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

generateSigner(umi);

const collectionAddress = publicKey("34YxSRxX4sKSv5sbtRZ815Qfsg7mnUt3NcNtoBezMCXt");

const nftAddress = publicKey("6YnfRSrZ4NXV5mQxKyGZNVsXDM98DLySwmkdwAJSdRiC");

const tx = await verifyCollectionV1(umi, {
    metadata: findMetadataPda(umi, { mint: nftAddress }),
    collectionMint: collectionAddress,
    authority: umi.identity,
}).sendAndConfirm(umi);

await new Promise(resolve => setTimeout(resolve, 10000));

console.log(`NFT ${nftAddress} verified as member of collection ${collectionAddress}. See Explorer at ${getExplorerLink("address", nftAddress, "devnet")}`);
