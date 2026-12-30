#!/usr/bin/env python3
"""Trustless node: outbound-only, allowlist, no files/accounts/keys. Prototype."""
import argparse, hashlib, json, os, pathlib, sys
ALLOW={"hash_publico","soma_verificavel","benchmark_sintetico"}
def run(t):
 if t.get("tipo") not in ALLOW or t.get("dado_sensivel"): return {"ok":False,"erro":"recusado"}
 if t["tipo"]=="hash_publico": r=hashlib.sha256(str(t["entrada_publica"]).encode()).hexdigest()
 elif t["tipo"]=="soma_verificavel": r=sum(t["numeros"])
 else: r=sum(i*i for i in range(min(int(t.get("n",1000)),100000)))
 return {"ok":True,"resultado":r}
if __name__=="__main__":
 p=argparse.ArgumentParser();p.add_argument("--self-test",action="store_true");p.add_argument("--uninstall",action="store_true");a=p.parse_args()
 if a.self_test: print(json.dumps(run({"tipo":"soma_verificavel","numeros":[1,2,3]})));sys.exit(0)
 if a.uninstall: print("Remova a pasta trustless-node; nenhum servico do sistema foi instalado.");sys.exit(0)
 print("No pronto. Backend HTTPS publicado e pareamento por codigo de uso unico sao exigidos antes de tarefas remotas.")
