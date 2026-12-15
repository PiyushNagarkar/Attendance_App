from getpass import getpass

from app.main import Role, SessionLocal, User, pwd


email = input("Admin email: ").strip().lower()
name = input("Admin name: ").strip() or "Campus Administrator"
password = getpass("New admin password (12+ characters): ")
confirmation = getpass("Confirm admin password: ")

if not email or "@" not in email:
    raise SystemExit("Enter a valid admin email.")
if len(password) < 12:
    raise SystemExit("Admin password must be at least 12 characters.")
if password != confirmation:
    raise SystemExit("Passwords do not match.")

with SessionLocal() as db:
    admin = db.query(User).filter_by(email=email).first()
    if admin and admin.role != Role.ADMIN.value:
        raise SystemExit("That email belongs to a non-admin account. Choose a dedicated admin email.")
    if not admin:
        admin = User(
            name=name,
            email=email,
            password_hash=pwd.hash(password),
            role=Role.ADMIN.value,
            active=True,
        )
        db.add(admin)
    else:
        admin.name = name
        admin.password_hash = pwd.hash(password)
        admin.active = True
    db.commit()

print(f"Admin account provisioned for {email}.")
