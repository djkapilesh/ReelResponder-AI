export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto py-6 px-4">
        <p className="text-center text-sm text-muted-foreground">
          © {currentYear} ReelResponder AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
