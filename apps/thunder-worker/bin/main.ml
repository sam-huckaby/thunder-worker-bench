let app = Thunder_worker_app.Routes.app |> Thunder_worker_app.Middleware.apply

let () =
  let request =
    Thunder.Request.make ~meth:Thunder.Method.GET ~url:"https://example.com/health"
      ~headers:Thunder.Headers.empty ~body:"" ()
  in
  let response = Thunder.Handler.run app request in
  print_endline (Thunder.Response.body_string response)
