let app = Thunder_worker_app.Routes.app |> Thunder_worker_app.Middleware.apply

let () = Entry.export app
