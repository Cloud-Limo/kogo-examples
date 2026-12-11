// The DAV's server: the list under /api, over the database
// DATABASE_URL names. The pages are served by Vite, which sends /api
// here (web/vite.config.ts). Given a command's name and its flags, as
// `dav addSecretary --email ... --password ...`, it runs that command
// of the list admin instead, and exits.
package main

import (
	"context"
	"flag"
	"log/slog"
	"net/http"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Cloud-Limo/kogo/prelude/kogo"
	"github.com/Cloud-Limo/kogo/prelude/kogo/command"
	"github.com/Cloud-Limo/kogo/prelude/kogo/rpc"
	ktime "github.com/Cloud-Limo/kogo/prelude/kogo/time"

	"dav/out/dav"
)

func main() {
	addr := flag.String("addr", "127.0.0.1:8639", "where to listen")
	origin := flag.String("origin", "http://localhost:5639", "the pages' origin, which every call must come from")
	flag.Parse()
	log := slog.New(slog.NewJSONHandler(os.Stderr, nil))
	cfg, err := pgxpool.ParseConfig(os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Error("DATABASE_URL", "error", err)
		os.Exit(2)
	}
	cfg.ConnConfig.RuntimeParams["timezone"] = "UTC"
	ctx := context.Background()
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		log.Error("pool", "error", err)
		os.Exit(2)
	}
	env := dav.Env{Clock: ktime.SystemClock(), Origin: *origin, Secure: false}
	if args := flag.Args(); len(args) > 0 {
		code := command.Run(kogo.NewDb(ctx, pool), env, dav.Admin, args[0], args[1:], os.Stdout, os.Stderr)
		pool.Close()
		os.Exit(code)
	}
	http.Handle("/api/", http.StripPrefix("/api", rpc.NewHandler(dav.Dav, pool, env, log)))
	log.Info("listening", "addr", *addr)
	if err := http.ListenAndServe(*addr, nil); err != nil {
		log.Error("listen", "error", err)
		os.Exit(1)
	}
}
