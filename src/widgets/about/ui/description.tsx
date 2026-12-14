import { SectionWhy } from "./section-why";
import { Header3 } from "./header3";

export function Description() {
  return (
    <section className="md:px-20 md:mx-20 py-20 px-4 bg-white font-['Raleway'] text-lg">
      <div className="md:w-1/2">
        <div className="mbe-6 md:mbe-8">
          <Header3 text="Для кого создан BasketGame?" />
          <p className="leading-[2.0]">
            Для организаторов баскетбольных турниров, спортивных школ и клубов,
            тренеров и представителей команд юношеских, молодёжных и взрослых
            категорий.
          </p>
        </div>
        <div>
          <Header3 text="Почему именно BasketGame?" />
          <SectionWhy
            image="mdi:lightning-bolt-outline"
            text="Удобный поиск турниров и команд по региону, полу и возрасту."
          />
          <SectionWhy
            image="mdi:dialogue-outline"
            text="Прямые контакты представителей и тренеров для авторизованных участников."
          />
          <SectionWhy
            image="mdi:drop-check-outline"
            text="Прозрачный контроль свободных мест, заявок и приглашений."
          />
        </div>
      </div>
    </section>
  );
}
