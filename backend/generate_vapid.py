import base64

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec


# Generate a private key using the P-256 elliptic curve
private_key = ec.generate_private_key(ec.SECP256R1())

# Convert private key into PEM format
private_pem = private_key.private_bytes(
    encoding=serialization.Encoding.PEM,
    format=serialization.PrivateFormat.PKCS8,
    encryption_algorithm=serialization.NoEncryption()
)

# Extract public key in uncompressed X9.62 format
public_key = private_key.public_key()

public_bytes = public_key.public_bytes(
    encoding=serialization.Encoding.X962,
    format=serialization.PublicFormat.UncompressedPoint
)

# Convert public key into URL-safe Base64
public_key_base64 = base64.urlsafe_b64encode(
    public_bytes
).rstrip(b"=").decode("utf-8")


# Save private key
with open("vapid_private.pem", "wb") as file:
    file.write(private_pem)


print("VAPID keys generated successfully!")
print("\nPUBLIC KEY:")
print(public_key_base64)

print("\nPRIVATE KEY saved in vapid_private.pem")