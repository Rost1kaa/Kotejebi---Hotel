export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl space-y-6 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">კონფიდენციალურობის პოლიტიკა</h1>
        <p className="text-sm text-slate-500">ბოლო განახლება: 23 თებერვალი, 2026</p>
        <p className="text-sm text-slate-600">
          ეს პოლიტიკა განმარტავს, როგორ აგროვებს, ამუშავებს და ინახავს პლატფორმა „კოტეჯები“
          პერსონალურ მონაცემებს.
        </p>
      </header>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">1. რა მონაცემებს ვაგროვებთ</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>ანგარიშის მონაცემები: ელფოსტა, სახელი/მეტსახელი, ავტორიზაციის ტექნიკური იდენტიფიკატორები;</li>
          <li>განცხადების მონაცემები: ტელეფონის ნომერი, აღწერა, ქალაქი, ფასი, ატვირთული ფოტოები;</li>
          <li>ტექნიკური მონაცემები: IP მისამართი, მოწყობილობის/ბრაუზერის ინფორმაცია, ლოგები;</li>
          <li>
            გადახდის მონაცემები: Stripe-ის ტრანზაქციის იდენტიფიკატორები, გადახდის სტატუსი და თანხა
            (ბარათის სრული მონაცემები არ ინახება ჩვენს სერვერებზე).
          </li>
        </ul>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">2. მონაცემების გამოყენების მიზნები</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>ანგარიშის შექმნა და ავთენტიკაცია;</li>
          <li>განცხადებების გამოქვეყნება და მართვა;</li>
          <li>VIP პაკეტებისა და ტეგების გადახდის დამუშავება;</li>
          <li>უსაფრთხოება, თაღლითობის პრევენცია და სერვისის ხარისხის გაუმჯობესება;</li>
          <li>მომხმარებლის მხარდაჭერა და სამართლებრივი ვალდებულებების შესრულება.</li>
        </ul>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">3. Cookies და მსგავსი ტექნოლოგიები</h2>
        <p>
          პლატფორმა იყენებს Cookies-ს სესიის მართვისთვის, ენის არჩევნის დასამახსოვრებლად და უსაფრთხოების
          მექანიზმებისთვის. Cookies-ის გამორთვამ შესაძლოა შეზღუდოს ზოგი ფუნქცია.
        </p>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">4. Stripe-ის გამოყენება</h2>
        <p>
          გადახდები მუშავდება Stripe-ის მიერ. Stripe დამოუკიდებლად ამუშავებს გადახდის სენსიტიურ
          მონაცემებს საკუთარი კონფიდენციალურობის პოლიტიკის შესაბამისად. ჩვენ ვინახავთ მხოლოდ იმ
          მონაცემებს, რაც აუცილებელია ტრანზაქციის სტატუსისა და ანგარიშგებისათვის.
        </p>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">5. მონაცემების გაზიარება</h2>
        <p>
          მონაცემები მესამე პირებს გადაეცემა მხოლოდ მომსახურების უზრუნველსაყოფად (მაგ. Stripe,
          ჰოსტინგი/ინფრასტრუქტურა) ან კანონით მოთხოვნილ შემთხვევებში.
        </p>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">6. მონაცემების შენახვის ვადა</h2>
        <p>
          მონაცემები ინახება იმდენ ხანს, რამდენიც საჭიროა მომსახურების მიწოდებისთვის, უსაფრთხოების
          მიზნით, საგადასახადო/სააღრიცხვო და სამართლებრივი ვალდებულებების შესასრულებლად.
        </p>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">7. მომხმარებლის უფლებები</h2>
        <p>
          საქართველოს მოქმედი კანონმდებლობის შესაბამისად, მომხმარებელს აქვს უფლება მოითხოვოს:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>მის შესახებ დამუშავებული მონაცემების შესახებ ინფორმაცია;</li>
          <li>არაზუსტი მონაცემების გასწორება;</li>
          <li>მონაცემების წაშლა ან დამუშავების შეზღუდვა შესაბამისი სამართლებრივი საფუძვლის არსებობისას;</li>
          <li>დამუშავების წინააღმდეგობა კანონით დადგენილ ფარგლებში.</li>
        </ul>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">8. უსაფრთხოება</h2>
        <p>
          ვიყენებთ ორგანიზაციულ და ტექნიკურ ზომებს მონაცემების დასაცავად, მათ შორის ავტორიზაციის,
          წვდომის კონტროლისა და მონიტორინგის მექანიზმებს. მიუხედავად ამისა, ინტერნეტით გადაცემა
          სრულად რისკისგან თავისუფალი ვერ იქნება.
        </p>
      </article>

      <article className="space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">9. საკონტაქტო ინფორმაცია</h2>
        <p>
          პერსონალური მონაცემების დამუშავებასთან დაკავშირებულ საკითხებზე დაგვიკავშირდით:
          privacy@kotejebi.ge
        </p>
      </article>
    </section>
  );
}
